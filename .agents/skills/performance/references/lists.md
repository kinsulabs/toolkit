# Lists

## Choose how the server divides it
| | By cursor | By page number |
|---|---|---|
| The request says | "25 after this one" | "Page 7" |
| Use it for | Anything that grows: orders, messages, history, public APIs | Small lists, or an admin table where someone needs to jump to a page |
| With many records | Always the same speed | Each page is slower, because the database reads and discards the previous ones |
| If someone adds a record while you read | Nothing repeats | Records repeat or are skipped |

If you doubt, use a cursor. With page numbers, limit how far they can go, and offer a search after that.

## Choose how it looks
It is a decision of the product, and the server does not change:

| Pattern | Good for |
|---|---|
| Numbered pages, or previous and next | Tables, results that someone compares or returns to |
| "Load more" button | Catalogs and phones. A good default |
| Infinite scroll | Content that people only explore, such as a feed. Not for search results, or if the footer matters |

- With "Load more" or infinite scroll, going back returns to the same place, and the page does not keep thousands of rows alive:
  limit the pages in memory (`maxPages` in TanStack Query), or draw only the visible rows.
- Keep the filters, the order, and the page in the address, so it can be shared.
- Loading, empty, error, and "there are no more" are four different states.

## The contract
```
GET /orders?limit=25&cursor=<text>
{ "items": [...], "nextCursor": "<text>" }      // null when there are no more
```

1. **`limit` is optional.** Without it, 25. If it asks for more than 100, answer with 100. Zero, negative, or not a number: an error.
2. **The cursor is a closed text** for the client, which never builds or reads it. It is not secret and it gives no permission:
   check its format, and apply the filter of the company and the user again on each page.
3. **Ask the database for one more than the page.** If it arrives, there is another page. It is cheaper than counting.
4. **Send the total only if the screen shows it.** Counting many records is slow. "More than 1,000" is usually enough.
5. The order and the filters come from a fixed list, as `security` says.

## The query
In PostgreSQL, with the newest first:

```sql
SELECT id, status, total, created_at
FROM orders
WHERE company_id = $1
  AND (created_at, id) < ($2::timestamptz, $3::uuid)   -- without this line on the first page
ORDER BY created_at DESC, id DESC
LIMIT 26;

CREATE INDEX ON orders (company_id, created_at DESC, id DESC);
```

- The index has the filter first, and then the order. `database` says when to add it.
- **Take the date of the cursor as text, from the database:** `created_at::text`. PostgreSQL keeps millionths of a second, and a JavaScript
  `Date` keeps thousandths. With a `Date`, records are repeated or lost, and only sometimes.
- If the order is another field, the cursor has that field and the `id`. If it can be empty, decide where the empty ones go,
  or do not allow that order.
- Never bring everything and cut it in the code. Never filter after paginating: pages would arrive half empty.

## The lists that are forgotten
| Case | What to do |
|---|---|
| Options of a field: customers, products | Search on the server while they write, and show 20 |
| A list inside a record: comments of a post | The first ones, and a link or button for the rest |
| Export to a file | In the background, by groups, and give a link when it is ready |
| A job that goes through all the records | By groups with a cursor, saving where it was |
| The API of another service | Follow its pages to the end, with a maximum. Reading only the first one loses data without an error |
| A chart or a map | The backend sends sums or groups, not each point |
| Rows with data from another table | One query for the page, never one for each row |

## Check it
- Fill the temporary database with enough invented records, such as 10,000. With three, everything looks fast.
- Go through all the pages: the total must match, and no `id` can repeat, also when several have the same date.
- Look at the query with `EXPLAIN`. It should use the index, without sorting everything.

## Sources
- Markus Winand, no offset: https://use-the-index-luke.com/no-offset
- Google, AIP-158, pagination: https://google.aip.dev/158
- Baymard Institute, pagination, infinite scroll, and "Load more": https://smashingmagazine.com/2016/03/pagination-infinite-scrolling-load-more-buttons

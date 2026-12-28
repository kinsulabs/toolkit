# Asking the user for what you cannot see

The user opens the page, not you. Make it easy: one message, numbered steps, and only what you will use. Checked on 2026-12-28 for
Chrome. In Edge it is almost the same. In another browser, look for its official page.

## What to ask for
| You need to know | Ask for |
|---|---|
| What the page says in an error | The text of the console |
| What the server received and answered | The request in "Network": address, status, "Payload", and "Response" |
| How it looks, or in which step it fails | One screenshot of each step, with the complete window and the address |
| Something that moves, appears late, or disappears | A short video, or screenshots before, during, and after |
| What happened in an application that is already published | The number that the error page shows, and the hour |

Ask for **text** when it is a log: a screenshot of the console cuts the long lines. Ask for a **screenshot** when it is something visual.

## The message
Translate it, and remove what you do not need:

<example>
To find the cause I need to see what your browser shows. It takes about two minutes:

1. Open http://localhost:3000/orders/7 and press `F12`. On a Mac, press `Cmd + Option + I`.
2. In **Console**, clear it with the 🚫 icon.
3. Repeat what failed: press "Apply discount".
4. In **Console**, copy the red messages and the ones that say `TEMP-DEBUG`, and paste them here.
5. In **Network**, choose the line `orders`, and copy what **Payload** and **Response** say.
6. Send me a screenshot of the complete page.

Before you send it, cover passwords, keys, and data of real people. Do not copy the **Cookie** or **Authorization** lines.
</example>

- If the page reloads, ask them to turn on "Preserve log" before they repeat it.
- If you need many requests, ask for the HAR file **without** sensitive data, which is the option by default in Chrome. It can still
  have personal data in the addresses and the answers.
- If the error is only on a phone, ask for the model, the browser, and a screenshot.
- If they send a secret, follow "If a secret was exposed" of `secrets`.

## When you receive it
1. Say in one line what it shows, so the user knows that it was useful.
2. Compare it with the possible causes. Do not take the explanation of the user as the cause: they describe well what they see, but the
   origin can be in another layer.
3. If something is missing, ask for it all together. After two times, stop and explain what you still do not know.

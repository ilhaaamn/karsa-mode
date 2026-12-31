# Order processing

Run `node example/checkout.mjs` from the skill root. The script checks three orders in isolated shops. Each reserves stock. No external systems or real payments are involved.

| Scenario | Expected outcome |
| --- | --- |
| Successful checkout | One write succeeds. The handler publishes confirmation and a receipt is queued. |
| Retry after busy write | The first attempt returns busy (line 12). Line 24 retries once and the second write succeeds. One receipt is queued. |
| Reject invalid amount | A zero amount fails validation (line 22). The handler records rejection (line 31). There are no writes, confirmations or receipts. |

## Follow the successful checkout

From System context, open Shop to see Order services. Start Successful checkout. After order publication, Payment service and Inventory receive the same event instance. During the payment check, open Payment service for the component path. When the handler requests a check, open Payment check to inspect the eight ordered sequence messages. Resume at each boundary to follow the payment result back to the handler. Confirmation creates a new event instance for Receipts. Retry and rejection have service-level coverage only.

The payment segment spans simulated seconds 2–12, including the sequence at 3–11. Stock reservation spans 2–15 so that it remains outstanding when the payment segment ends. The test observer verifies the receipt only after both branches finish. In the failure scenario it checks rejection after stock and payment checks. Only the observer waits for queued work to drain (lines 73–75). Neither subscriber waits for the other.

## Evidence

These are logical roles in one process. The broker queues JavaScript microtasks, which execute serially. The diagram models causal independence. Timing and instance identifiers are illustrative. Payment records and stock reservations live in memory. The test caller plays the customer, then separately observes the results.

Evidence strings identify the file, SHA-256 prefix, symbol and lines. Check with `sha256sum example/checkout.mjs`. After changing this demonstration source, retrace affected paths and update citations. The CLI reads authored JSON only.

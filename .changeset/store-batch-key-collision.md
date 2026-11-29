---
"@langchain/langgraph-checkpoint": patch
---

`InMemoryStore.batch()` no longer drops a put when an item key containing `:` flattens to the same string as a nested namespace and key (for example `["a"], "b:c"` and `["a", "b"], "c"`). Vector search no longer treats those two distinct items as duplicates either.

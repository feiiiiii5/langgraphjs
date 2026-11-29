import { describe, it, expect } from "vitest";
import { Embeddings } from "@langchain/core/embeddings";
import { InMemoryStore } from "../store/memory.js";

class StaticEmbeddings extends Embeddings {
  async embedDocuments(texts: string[]): Promise<number[][]> {
    return texts.map(() => [1, 0]);
  }

  async embedQuery(_query: string): Promise<number[]> {
    return [1, 0];
  }
}

describe("InMemoryStore item identity", () => {
  it("keeps puts whose flattened namespace/key strings are equal but whose items are distinct", async () => {
    const store = new InMemoryStore();

    await store.batch([
      { namespace: ["a"], key: "b:c", value: { source: "flat-key" } },
      { namespace: ["a", "b"], key: "c", value: { source: "nested-ns" } },
    ]);

    expect(await store.get(["a"], "b:c")).toMatchObject({
      value: { source: "flat-key" },
    });
    expect(await store.get(["a", "b"], "c")).toMatchObject({
      value: { source: "nested-ns" },
    });
  });

  it("does not dedupe distinct items with colliding flattened keys in vector search", async () => {
    const store = new InMemoryStore({
      index: { dims: 2, embeddings: new StaticEmbeddings() },
    });

    await store.batch([
      { namespace: ["a"], key: "b:c", value: { text: "first" } },
      { namespace: ["a", "b"], key: "c", value: { text: "second" } },
    ]);

    const results = await store.search(["a"], { query: "first" });
    expect(
      results.map((item) => `${item.namespace.join(".")}:${item.key}`).sort()
    ).toEqual(["a.b:c", "a:b:c"]);
  });
});

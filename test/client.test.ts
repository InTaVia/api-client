import assert from "node:assert/strict";
import { test } from "node:test";

import {
	configureApiBaseUrl,
	getEntityById,
	retrieveEntitiesByIds,
	searchEntities,
} from "../src/index";

configureApiBaseUrl("https://example.com");

test("encodes ids in pathnames", () => {
	const url = getEntityById.url({ id: "https://example.com/a?b" });
	assert.equal(
		String(url),
		"https://example.com/v2/api/entities/https%3A%2F%2Fexample.com%2Fa%3Fb",
	);
});

test("adds search params, and omits undefined values", () => {
	const url = searchEntities.url({
		q: "dürer",
		page: 2,
		kind: ["person", "place"],
		gender: undefined,
	});
	assert.equal(url.pathname, "/v2/api/entities/search");
	assert.equal(url.searchParams.get("q"), "dürer");
	assert.equal(url.searchParams.get("page"), "2");
	assert.deepEqual(url.searchParams.getAll("kind"), ["person", "place"]);
	assert.equal(url.searchParams.has("gender"), false);
});

test("sends ids in request body", () => {
	assert.deepEqual(retrieveEntitiesByIds.options({ id: ["a", "b"] }), {
		json: { id: ["a", "b"] },
		method: "post",
		responseType: "json",
	});
});

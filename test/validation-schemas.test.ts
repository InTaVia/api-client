import assert from "node:assert/strict";
import { test } from "node:test";

import { entity, event, person, place } from "../src/index";

const base = { id: "1", label: { default: "Label" }, relations: [] };

function getErrorPaths(result: { error?: { issues: Array<{ path: Array<PropertyKey> }> } }) {
	return result.error?.issues.map((issue) => issue.path.join("."));
}

test("accepts valid entities", () => {
	const result = entity.safeParse({
		...base,
		kind: "person",
		gender: { id: "female", label: { default: "Female" } },
		occupations: [{ id: "writer", label: { default: "Writer" } }],
		linkedIds: [{ label: "Wikidata", url: "https://www.wikidata.org/wiki/Q1" }],
	});
	assert.equal(result.success, true);
	assert.equal(entity.safeParse({ ...base, kind: "group" }).success, true);
});

test("removes unknown properties", () => {
	const input = { ...base, kind: "person" };
	assert.deepEqual(person.parse({ ...input, unknown: true }), input);
});

test("rejects invalid entities", () => {
	assert.deepEqual(getErrorPaths(entity.safeParse({ ...base, kind: "unknown" })), ["kind"]);
	assert.deepEqual(getErrorPaths(person.safeParse({ ...base, kind: "person", id: 1 })), ["id"]);
	assert.deepEqual(
		getErrorPaths(
			person.safeParse({ ...base, kind: "person", linkedIds: [{ label: "", url: "invalid" }] }),
		),
		["linkedIds.0.url"],
	);
});

test("rejects invalid coordinates", () => {
	const valid = { type: "Point", coordinates: [14.5, 46.05] };
	const invalid = { type: "Point", coordinates: [Number.NaN, 46.05] };
	assert.equal(place.safeParse({ ...base, kind: "place", geometry: valid }).success, true);
	assert.equal(place.safeParse({ ...base, kind: "place", geometry: invalid }).success, false);
});

test("requires event dates to include time", () => {
	const input = { ...base, kind: "birth" };
	assert.equal(event.safeParse({ ...input, startDate: "1898-01-01T00:00:00Z" }).success, true);
	assert.equal(event.safeParse({ ...input, startDate: "1898-01-01" }).success, false);
});

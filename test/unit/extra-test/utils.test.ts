import { 
  findOrThrowNotFound, 
  throwConflictIfFound, 
  parseISODateParamToUTC, 
  parseStringArrayParam 
} from "@utils";
import { ConflictError } from "@models/errors/ConflictError";
import { NotFoundError } from "@models/errors/NotFoundError";

describe("Utils", () => {
  describe("findOrThrowNotFound", () => {
    const testArray = [
      { id: 1, name: "item1" },
      { id: 2, name: "item2" },
      { id: 3, name: "item3" }
    ];

    it("should return item when found", () => {
      const result = findOrThrowNotFound(
        testArray,
        (item) => item.id === 2,
        "Item not found"
      );
      
      expect(result).toEqual({ id: 2, name: "item2" });
    });

    it("should throw NotFoundError when item not found", () => {
      expect(() => {
        findOrThrowNotFound(
          testArray,
          (item) => item.id === 999,
          "Item with id 999 not found"
        );
      }).toThrow(new NotFoundError("Item with id 999 not found"));
    });

    it("should work with empty array", () => {
      expect(() => {
        findOrThrowNotFound(
          [],
          (item: any) => item.id === 1,
          "No items in array"
        );
      }).toThrow(new NotFoundError("No items in array"));
    });
  });

  describe("throwConflictIfFound", () => {
    const testArray = [
      { id: 1, name: "item1" },
      { id: 2, name: "item2" }
    ];

    it("should not throw when item not found", () => {
      expect(() => {
        throwConflictIfFound(
          testArray,
          (item) => item.id === 999,
          "Item already exists"
        );
      }).not.toThrow();
    });

    it("should throw ConflictError when item found", () => {
      expect(() => {
        throwConflictIfFound(
          testArray,
          (item) => item.id === 2,
          "Item with id 2 already exists"
        );
      }).toThrow(new ConflictError("Item with id 2 already exists"));
    });

    it("should work with empty array", () => {
      expect(() => {
        throwConflictIfFound(
          [],
          (item: any) => item.id === 1,
          "Should not conflict"
        );
      }).not.toThrow();
    });
  });

  describe("parseISODateParamToUTC", () => {
    it("should parse valid ISO date string", () => {
      const dateString = "2023-12-25T10:30:00Z";
      const result = parseISODateParamToUTC(dateString);
      
      expect(result).toBeInstanceOf(Date);
      expect(result?.toISOString()).toBe("2023-12-25T10:30:00.000Z");
    });

    it("should handle URL encoded date string", () => {
      const encodedDate = encodeURIComponent("2023-12-25T10:30:00Z");
      const result = parseISODateParamToUTC(encodedDate);
      
      expect(result).toBeInstanceOf(Date);
      expect(result?.toISOString()).toBe("2023-12-25T10:30:00.000Z");
    });

    it("should return undefined for non-string input", () => {
      expect(parseISODateParamToUTC(123)).toBeUndefined();
      expect(parseISODateParamToUTC(null)).toBeUndefined();
      expect(parseISODateParamToUTC(undefined)).toBeUndefined();
      expect(parseISODateParamToUTC({})).toBeUndefined();
      expect(parseISODateParamToUTC([])).toBeUndefined();
    });

    it("should return undefined for invalid date string", () => {
      expect(parseISODateParamToUTC("invalid-date")).toBeUndefined();
      expect(parseISODateParamToUTC("2023-13-45")).toBeUndefined();
      expect(parseISODateParamToUTC("not a date")).toBeUndefined();
      expect(parseISODateParamToUTC("")).toBeUndefined();
    });

    it("should handle edge case dates", () => {
      expect(parseISODateParamToUTC("2023-02-29")).toBeUndefined(); // Invalid leap year
      
      const validLeapYear = parseISODateParamToUTC("2024-02-29");
      expect(validLeapYear).toBeInstanceOf(Date);
    });
  });

  describe("parseStringArrayParam", () => {
    it("should parse comma-separated string", () => {
      const result = parseStringArrayParam("apple,banana,cherry");
      expect(result).toEqual(["apple", "banana", "cherry"]);
    });

    it("should trim whitespace from string elements", () => {
      const result = parseStringArrayParam("  apple  ,  banana  ,  cherry  ");
      expect(result).toEqual(["apple", "banana", "cherry"]);
    });

    it("should filter out empty strings", () => {
      const result = parseStringArrayParam("apple,,banana,  ,cherry");
      expect(result).toEqual(["apple", "banana", "cherry"]);
    });

    it("should handle single string without commas", () => {
      const result = parseStringArrayParam("single");
      expect(result).toEqual(["single"]);
    });

    it("should handle empty string", () => {
      const result = parseStringArrayParam("");
      expect(result).toEqual([]);
    });

    it("should handle string with only commas and spaces", () => {
      const result = parseStringArrayParam("  ,  ,  ");
      expect(result).toEqual([]);
    });

    it("should parse array input", () => {
      const result = parseStringArrayParam(["apple", "banana", "cherry"]);
      expect(result).toEqual(["apple", "banana", "cherry"]);
    });

    it("should handle mixed array with non-strings", () => {
      const result = parseStringArrayParam(["apple", 123, "banana", null, "cherry"]);
      expect(result).toEqual(["apple", "banana", "cherry"]);
    });

    it("should handle array with empty strings and trim", () => {
      const result = parseStringArrayParam(["  apple  ", "", "  banana  ", "   ", "cherry"]);
      expect(result).toEqual(["apple", "banana", "cherry"]);
    });

    it("should return undefined for non-string non-array input", () => {
      expect(parseStringArrayParam(123)).toBeUndefined();
      expect(parseStringArrayParam(null)).toBeUndefined();
      expect(parseStringArrayParam(undefined)).toBeUndefined();
      expect(parseStringArrayParam({})).toBeUndefined();
      expect(parseStringArrayParam(true)).toBeUndefined();
    });

    it("should handle empty array", () => {
      const result = parseStringArrayParam([]);
      expect(result).toEqual([]);
    });

    it("should handle complex comma-separated scenario", () => {
      const result = parseStringArrayParam("item1,item2,item3,item4");
      expect(result).toEqual(["item1", "item2", "item3", "item4"]);
    });
  });
}); 
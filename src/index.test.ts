import { test, expect, describe } from "bun:test"
import type { JSONSchema4 } from "json-schema"
import { compile } from "./index"

describe("basics", () => {
  test("simple object schema", async () => {
    const input: JSONSchema4 = {
      title: 'Example Schema',
      type: 'object',
      properties: {
        firstName: {
          type: 'string',
        },
        lastName: {
          id: 'lastName',
          type: 'string',
        },
        age: {
          description: 'Age in years',
          type: 'integer',
          minimum: 0,
        },
        height: {
          $id: 'height',
          type: 'number',
        },
        favoriteFoods: {
          type: 'array',
        },
        likesDogs: {
          type: 'boolean',
        },
      },
      required: ['firstName', 'lastName'],
    }
    const result = await compile(input, 'basics')
    expect(result).toMatchSnapshot()
  })
})

describe("arrayOfType", () => {
  test("array of type", async () => {
    const input: JSONSchema4 = {
      title: 'Array of type',
      type: 'object',
      properties: {
        foo: {
          items: {
            type: 'string',
          },
          type: 'array',
        },
        bar: {
          items: {
            type: 'string',
          },
          type: ['array'],
        },
        baz: {
          items: {
            type: ['string', 'number'],
          },
          type: ['array'],
        },
        moo: {
          items: [{type: 'integer'}, {type: 'string'}],
        },
      },
    }
    const result = await compile(input, 'arrayOfType')
    expect(result).toMatchSnapshot()
  })
})

describe("arrayMaxMinItems", () => {
  test("array with maxItems and minItems", async () => {
    const input: JSONSchema4 = {
      title: 'Array min/max items',
      type: 'object',
      properties: {
        array1: {
          type: 'array',
          minItems: 1,
          items: {type: 'string'},
        },
        array2: {
          type: 'array',
          maxItems: 3,
          items: {type: 'string'},
        },
        array3: {
          type: 'array',
          minItems: 1,
          maxItems: 3,
          items: {type: 'string'},
        },
      },
    }
    const result = await compile(input, 'arrayMaxMinItems')
    expect(result).toMatchSnapshot()
  })
})

describe("booleanSchema", () => {
  test("boolean schema true", async () => {
    const result = await compile(true, 'booleanSchema1')
    expect(result).toMatchSnapshot()
  })

  test("boolean schema false", async () => {
    const result = await compile(false, 'booleanSchema2')
    expect(result).toMatchSnapshot()
  })
})

describe("deprecated", () => {
  test("deprecated properties", async () => {
    const input: JSONSchema4 = {
      title: 'Deprecated',
      type: 'object',
      properties: {
        oldProp: {
          type: 'string',
          deprecated: true,
        } as JSONSchema4,
        newProp: {
          type: 'string',
        },
      },
    }
    const result = await compile(input, 'deprecated')
    expect(result).toMatchSnapshot()
  })
})

describe("emptySchema", () => {
  test("empty schema", async () => {
    const input: JSONSchema4 = {}
    const result = await compile(input, 'emptySchema')
    expect(result).toMatchSnapshot()
  })
})

describe("enum", () => {
  test("enum with JSON literal", async () => {
    const input: JSONSchema4 = {
      title: 'Enum with JSON literal',
      enum: [{type: 'string'}, {foo: 3}, 'foo', {foo: {bar: 'baz'}}, [2, 3, 4], [{foo: [4, 6]}]],
    }
    const result = await compile(input, 'enum4')
    expect(result).toMatchSnapshot()
  })

  test("string enum", async () => {
    const input: JSONSchema4 = {
      title: 'String enum',
      type: 'string',
      enum: ['foo', 'bar', 'baz'],
    }
    const result = await compile(input, 'enum5')
    expect(result).toMatchSnapshot()
  })

  test("named enum with tsEnumNames", async () => {
    const input: JSONSchema4 = {
      title: 'Named enum',
      type: 'string',
      enum: ['foo', 'bar', 'baz'],
      tsEnumNames: ['FOO', 'BAR', 'BAZ'],
    } as JSONSchema4
    const result = await compile(input, 'enum6')
    expect(result).toMatchSnapshot()
  })
})

describe("enumValidation", () => {
  test("enum and tsEnumNames length mismatch throws", async () => {
    const input: JSONSchema4 = {
      title: 'Invalid enum',
      type: 'string',
      enum: ['foo', 'bar', 'baz'],
      tsEnumNames: ['FOO', 'BAR'],
    } as JSONSchema4
    await expect(compile(input, 'enumValidation1')).rejects.toThrow()
  })

  test("tsEnumNames with non-string throws", async () => {
    const input: JSONSchema4 = {
      title: 'Invalid enum',
      type: 'string',
      enum: ['foo', 'bar'],
      tsEnumNames: ['FOO', 123],
    } as JSONSchema4
    await expect(compile(input, 'enumValidation2')).rejects.toThrow()
  })
})

describe("union", () => {
  test("union type", async () => {
    const input: JSONSchema4 = {
      $schema: 'http://json-schema.org/draft-07/schema',
      type: 'object',
      properties: {
        test: {
          type: 'object',
          properties: {
            test1: {
              type: ['boolean', 'array'],
              minItems: 1,
              items: {
                type: 'string',
              },
            },
            test2: {
              type: ['boolean', 'array'],
              minItems: 1,
              items: {
                type: 'string',
              },
            },
          },
        },
      },
    }
    const result = await compile(input, 'union')
    expect(result).toMatchSnapshot()
  })
})

describe("patternProperties", () => {
  test("pattern properties", async () => {
    const input: JSONSchema4 = {
      title: 'Pattern Properties',
      type: 'object',
      patternProperties: {
        '^S_': {type: 'string'},
        '^I_': {type: 'integer'},
      },
      additionalProperties: false,
    }
    const result = await compile(input, 'patternProperties')
    expect(result).toMatchSnapshot()
  })

  test("single pattern property", async () => {
    const input: JSONSchema4 = {
      title: 'Single Pattern Property',
      type: 'object',
      patternProperties: {
        '.*': {type: 'string'},
      },
    }
    const result = await compile(input, 'singlePatternProperty')
    expect(result).toMatchSnapshot()
  })
})

describe("allOf", () => {
  test("allOf", async () => {
    const input: JSONSchema4 = {
      title: 'AllOf',
      allOf: [
        {
          type: 'object',
          properties: {
            foo: {type: 'string'},
          },
        },
        {
          type: 'object',
          properties: {
            bar: {type: 'number'},
          },
        },
      ],
    }
    const result = await compile(input, 'allOf')
    expect(result).toMatchSnapshot()
  })
})

describe("anyOf", () => {
  test("anyOf", async () => {
    const input: JSONSchema4 = {
      title: 'AnyOf',
      anyOf: [
        {type: 'string'},
        {type: 'number'},
      ],
    }
    const result = await compile(input, 'anyOf')
    expect(result).toMatchSnapshot()
  })
})

describe("oneOf", () => {
  test("oneOf", async () => {
    const input: JSONSchema4 = {
      title: 'OneOf',
      oneOf: [
        {type: 'string'},
        {type: 'number'},
      ],
    }
    const result = await compile(input, 'oneOf')
    expect(result).toMatchSnapshot()
  })
})

describe("additionalProperties", () => {
  test("additionalProperties true", async () => {
    const input: JSONSchema4 = {
      title: 'Additional Properties True',
      type: 'object',
      properties: {
        foo: {type: 'string'},
      },
      additionalProperties: true,
    }
    const result = await compile(input, 'additionalPropertiesTrue')
    expect(result).toMatchSnapshot()
  })

  test("additionalProperties false", async () => {
    const input: JSONSchema4 = {
      title: 'Additional Properties False',
      type: 'object',
      properties: {
        foo: {type: 'string'},
      },
      additionalProperties: false,
    }
    const result = await compile(input, 'additionalPropertiesFalse')
    expect(result).toMatchSnapshot()
  })

  test("additionalProperties with schema", async () => {
    const input: JSONSchema4 = {
      title: 'Additional Properties Schema',
      type: 'object',
      properties: {
        foo: {type: 'string'},
      },
      additionalProperties: {type: 'number'},
    }
    const result = await compile(input, 'additionalPropertiesSchema')
    expect(result).toMatchSnapshot()
  })
})

describe("customType", () => {
  test("custom type with tsType", async () => {
    const input: JSONSchema4 = {
      title: 'Custom Type',
      type: 'object',
      properties: {
        foo: {
          tsType: 'Date',
        } as JSONSchema4,
      },
    }
    const result = await compile(input, 'customType')
    expect(result).toMatchSnapshot()
  })
})

describe("options", () => {
  test("strictIndexSignatures", async () => {
    const input: JSONSchema4 = {
      title: 'Strict Index',
      type: 'object',
      additionalProperties: {type: 'string'},
    }
    const result = await compile(input, 'strictIndex', {strictIndexSignatures: true})
    expect(result).toMatchSnapshot()
  })

  test("enableConstEnums false", async () => {
    const input: JSONSchema4 = {
      title: 'Non Const Enum',
      type: 'string',
      enum: ['foo', 'bar'],
      tsEnumNames: ['FOO', 'BAR'],
    } as JSONSchema4
    const result = await compile(input, 'nonConstEnum', {enableConstEnums: false})
    expect(result).toMatchSnapshot()
  })

  test("unreachableDefinitions", async () => {
    const input: JSONSchema4 = {
      title: 'With Definitions',
      type: 'object',
      properties: {
        foo: {type: 'string'},
      },
      definitions: {
        Bar: {
          type: 'object',
          properties: {
            bar: {type: 'number'},
          },
        },
      },
    }
    const result = await compile(input, 'unreachableDefinitions', {unreachableDefinitions: true})
    expect(result).toMatchSnapshot()
  })

  test("unknownAny false", async () => {
    const input: JSONSchema4 = {}
    const result = await compile(input, 'unknownAnyFalse', {unknownAny: false})
    expect(result).toMatchSnapshot()
  })

  test("custom bannerComment", async () => {
    const input: JSONSchema4 = {type: 'string'}
    const result = await compile(input, 'customBanner', {bannerComment: '// Custom banner'})
    expect(result).toMatchSnapshot()
  })

  test("ignoreMinAndMaxItems", async () => {
    const input: JSONSchema4 = {
      title: 'Ignore Min Max',
      type: 'array',
      minItems: 2,
      maxItems: 5,
      items: {type: 'string'},
    }
    const result = await compile(input, 'ignoreMinMax', {ignoreMinAndMaxItems: true})
    expect(result).toMatchSnapshot()
  })
})

describe("required", () => {
  test("required properties", async () => {
    const input: JSONSchema4 = {
      title: 'Required',
      type: 'object',
      properties: {
        foo: {type: 'string'},
        bar: {type: 'number'},
        baz: {type: 'boolean'},
      },
      required: ['foo', 'bar'],
    }
    const result = await compile(input, 'required')
    expect(result).toMatchSnapshot()
  })
})

describe("withDescription", () => {
  test("properties with descriptions", async () => {
    const input: JSONSchema4 = {
      title: 'With Description',
      description: 'Top level description',
      type: 'object',
      properties: {
        foo: {
          type: 'string',
          description: 'This is foo',
        },
        bar: {
          type: 'number',
          description: 'This is bar\nwith multiple lines',
        },
      },
    }
    const result = await compile(input, 'withDescription')
    expect(result).toMatchSnapshot()
  })
})

describe("reservedWords", () => {
  test("reserved word property names", async () => {
    const input: JSONSchema4 = {
      title: 'Reserved Words',
      type: 'object',
      properties: {
        'for': {type: 'string'},
        'class': {type: 'string'},
        'function': {type: 'string'},
        'import': {type: 'string'},
      },
    }
    const result = await compile(input, 'reservedWords')
    expect(result).toMatchSnapshot()
  })
})

describe("specialCharacters", () => {
  test("special character property names", async () => {
    const input: JSONSchema4 = {
      title: 'Special Characters',
      type: 'object',
      properties: {
        'foo-bar': {type: 'string'},
        'foo.bar': {type: 'string'},
        'foo bar': {type: 'string'},
        '123': {type: 'string'},
      },
    }
    const result = await compile(input, 'specialCharacters')
    expect(result).toMatchSnapshot()
  })
})

describe("nullType", () => {
  test("null type", async () => {
    const input: JSONSchema4 = {
      title: 'Null Type',
      type: 'object',
      properties: {
        foo: {type: 'null'},
        bar: {type: ['string', 'null']},
      },
    }
    const result = await compile(input, 'nullType')
    expect(result).toMatchSnapshot()
  })
})

describe("const", () => {
  test("const value", async () => {
    const input: JSONSchema4 = {
      title: 'Const',
      type: 'object',
      properties: {
        foo: {const: 'bar'} as JSONSchema4,
        baz: {const: 123} as JSONSchema4,
        qux: {const: true} as JSONSchema4,
      },
    }
    const result = await compile(input, 'const')
    expect(result).toMatchSnapshot()
  })
})

describe("nestedObjects", () => {
  test("deeply nested objects", async () => {
    const input: JSONSchema4 = {
      title: 'Nested',
      type: 'object',
      properties: {
        level1: {
          type: 'object',
          properties: {
            level2: {
              type: 'object',
              properties: {
                level3: {type: 'string'},
              },
            },
          },
        },
      },
    }
    const result = await compile(input, 'nested')
    expect(result).toMatchSnapshot()
  })
})

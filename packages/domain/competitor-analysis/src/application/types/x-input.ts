export type XInput<Value> = Value extends string
  ? string
  : Value extends number
    ? number
    : Value extends boolean
      ? boolean
      : Value extends (infer Item)[]
        ? XInput<Item>[]
        : Value extends object
          ? { [Key in keyof Value]: XInput<Value[Key]> }
          : Value

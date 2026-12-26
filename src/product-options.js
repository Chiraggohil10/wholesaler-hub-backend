export const defaultFields = [
  { id: "size", label: "Size" },
  { id: "colour", label: "Colour" },
];

export function normalizeProduct(product) {
  const fields = product.optionFields ?? defaultFields;
  return {
    ...product,
    optionFields: fields,
    specifications: product.specifications ?? [],
    variants: product.variants.map((variant) => {
      const options = variant.options ?? [
        { fieldId: "size", value: variant.size },
        { fieldId: "colour", value: variant.colour },
      ];
      return {
        ...variant,
        options: fields.map((field) => ({
          fieldId: field.id,
          value: options.find((o) => o.fieldId === field.id)?.value ?? "",
        })),
        // Retain compatibility for legacy size/colour consumers.
        size: fields.some((f) => f.id === "size")
          ? (options.find((o) => o.fieldId === "size")?.value ?? "")
          : "",
        colour: fields.some((f) => f.id === "colour")
          ? (options.find((o) => o.fieldId === "colour")?.value ?? "")
          : "",
      };
    }),
  };
}

export function optionDetails(product, variant) {
  return product.optionFields.map((field) => ({
    id: field.id,
    label: field.label,
    value: variant.options.find((o) => o.fieldId === field.id)?.value ?? "",
  }));
}

export function billOptions(line) {
  const details = line.optionDetails;
  if (!details) return [line.size, line.colour].filter(Boolean).join("-");
  if (
    details.length === 2 &&
    details[0].id === "size" &&
    details[0].label === "Size" &&
    details[1].id === "colour" &&
    details[1].label === "Colour"
  ) {
    return details.map((o) => o.value).join("-");
  }
  return details.map((o) => o.label + ": " + o.value).join(" | ");
}

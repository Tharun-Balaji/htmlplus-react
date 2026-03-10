/** @type {import("prettier").Config} */
export default {
  plugins: ["@trivago/prettier-plugin-sort-imports"],
  importOrder: ["^react$", "^@?\\w", "^\\.\\./", "^\\./"],
  importOrderSeparation: true,
  importOrderSortSpecifiers: true,
  singleQuote: false,
  trailingComma: "none"
};

/** xlsx mini 发行版没有类型声明，借用主包类型 */
declare module 'xlsx/dist/xlsx.mini.min.js' {
  const XLSX: typeof import('xlsx')
  export = XLSX
}

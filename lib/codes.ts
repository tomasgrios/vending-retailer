/** Código con el que se nombran tickets y consultas: sale del id, así no es correlativo. */
const code = (prefix: string, id: string) => `${prefix}-${id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;
export const ticketCode = (id: string) => code("T", id);
export const supportCode = (id: string) => code("S", id);

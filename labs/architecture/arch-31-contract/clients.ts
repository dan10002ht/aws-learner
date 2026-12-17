type Reply = Record<string, unknown> | null;

function read(reply: Reply, key: string) {
  if (reply === null) return "Chưa có đơn";
  const value = reply[key];
  if (typeof value !== "string" || !value.trim()) throw new Error("Thiếu hoặc sai " + key);
  return value.toUpperCase();
}

export const clients = {
  old: (reply: Reply) => read(reply, "status"),
  new: (reply: Reply) => read(reply, "state"),
};

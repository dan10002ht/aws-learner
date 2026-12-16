import { pathToFileURL } from "node:url";

export function main(url: string) {
  return url === pathToFileURL(process.argv[1]).href;
}

import { afterFailure } from "./app/failure.ts";
import { failures } from "./adapters/sqlite.ts";

for (const id of ["a", "b"]) console.log(id, afterFailure(id, failures));

import { afterFailure } from "./app/failure.ts";

for (const id of ["a", "b"]) console.log(id, afterFailure(id));

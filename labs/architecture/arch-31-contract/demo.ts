import { clients } from "./clients.ts";
import { fixture } from "./provider.ts";

for (const version of ["before", "expand", "final"]) {
  const provider = fixture(version);
  try {
    const reply = provider.lookup("S7", 2);
    console.log(version, JSON.stringify(reply));
    for (const [name, client] of Object.entries(clients)) {
      try {
        console.log(name, client(reply), "/", client(provider.lookup("S7", 3)));
      } catch (error) {
        console.log(name, (error as Error).message);
      }
    }
  } finally {
    provider.close();
  }
}

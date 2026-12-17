module.exports = {
  forbidden: [{
    name: "app-independent-of-storage",
    severity: "error",
    comment: "Keep business rules testable in memory. Pass a port instead.",
    from: { path: "^s2/src/app/" },
    to: { path: "^(s2/src/adapters/|node:sqlite$)" },
  }],
  options: { tsPreCompilationDeps: true },
};

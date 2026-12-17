export class FranchiseApiNotConnectedError extends Error {
  constructor(endpointName: string) {
    super(
      `${endpointName} is not connected to a backend API yet. Implement it in src/apis/ when backend endpoints are ready.`,
    );
    this.name = "FranchiseApiNotConnectedError";
  }
}

export function throwApiNotConnected(endpointName: string): never {
  throw new FranchiseApiNotConnectedError(endpointName);
}

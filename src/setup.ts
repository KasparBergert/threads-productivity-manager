import type { CreateThreadManager, LoadConfig } from "./interfaces/config.js";
import type { DestinationFactory } from "./interfaces/destination.js";

// Configuration and destination selection are still to be designed.
export const loadConfig: LoadConfig = async () => {
  throw new Error("Configuration loading has not been implemented yet.");
};

export const destinationFactory: DestinationFactory = {
  async createDestination() {
    throw new Error("Destination selection has not been implemented yet.");
  },
};

// This will construct the shared facade once its implementation exists.
export const createThreadManager: CreateThreadManager = async () => {
  throw new Error("ThreadManager construction has not been implemented yet.");
};

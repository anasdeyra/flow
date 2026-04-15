import { Injectable } from "@nestjs/common";
import { getVersion } from "@flow/core";

@Injectable()
export class AppService {
  getStatus(): object {
    return {
      app: "@flow/api",
      version: getVersion(),
      timestamp: new Date().toISOString(),
    };
  }

  getVersion(): string {
    return getVersion();
  }
}

import { Injectable } from "@nestjs/common";

@Injectable()
export class AppService {
  getStatus(): object {
    return {
      app: "@flow/api",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
    };
  }

  getVersion(): string {
    return "1.0.0";
  }
}

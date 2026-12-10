import { Injectable } from "@nestjs/common";
import { dirname } from "node:path";

@Injectable()
export class AppService {
  getHello() {
    return `<pre>${dirname}</pre>`;
  }
}

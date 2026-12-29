import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { join } from "node:path";

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const url = configService.getOrThrow<string>(
          "DATA_BASE_CONNECTION_STRING",
        );
        const dbSsl = configService.get<string>("DB_SSL");
        const isLocal =
          url.includes("localhost") ||
          url.includes("127.0.0.1") ||
          url.includes("sslmode=disable");
        const useSsl = dbSsl !== undefined ? dbSsl === "true" : !isLocal;

        const dbSynchronize = configService.get<string>("DB_SYNCHRONIZE");
        const synchronize =
          dbSynchronize !== undefined
            ? dbSynchronize === "true"
            : configService.get<string>("NODE_ENV") !== "production";

        return {
          type: "postgres",
          url,
          autoLoadEntities: true,
          synchronize,
          ssl: useSsl ? { rejectUnauthorized: false } : false,
          entities: [join(import.meta.dirname, "entities", "*.entity{.ts,.js}")],
        };
      },
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}

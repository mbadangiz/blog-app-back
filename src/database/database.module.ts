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
        const isLocal = url.includes("localhost") || url.includes("127.0.0.1");

        return {
          type: "postgres",
          url,
          autoLoadEntities: true,
          synchronize: configService.get<string>("NODE_ENV") !== "production",
          ssl: isLocal ? false : { rejectUnauthorized: false },
          entities: [join(import.meta.dirname, "entities", "*.entity{.ts,.js}")],
        };
      },
    }),
  ],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}

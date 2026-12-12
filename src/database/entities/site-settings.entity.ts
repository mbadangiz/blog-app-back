import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

@Entity()
export class SiteSettings {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 100 })
  siteName: string;

  @Column({ type: "varchar", length: 300 })
  description: string;

  @Column({ type: "varchar", length: 100 })
  email: string;

  @Column({ type: "varchar", length: 50 })
  phone: string;

  @Column({ type: "varchar", length: 150 })
  workingHours: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  instagramUrl: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  linkedinUrl: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  telegramUrl: string | null;

  @Column({ type: "varchar", length: 255 })
  copyrightText: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

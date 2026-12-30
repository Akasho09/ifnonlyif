-- AlterTable
CREATE SEQUENCE kpi_id_seq;
ALTER TABLE "KPI" ALTER COLUMN "id" SET DEFAULT nextval('kpi_id_seq');
ALTER SEQUENCE kpi_id_seq OWNED BY "KPI"."id";

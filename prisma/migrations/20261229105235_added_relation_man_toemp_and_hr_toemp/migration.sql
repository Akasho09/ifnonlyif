-- AlterTable
CREATE SEQUENCE idmap_id_seq;
ALTER TABLE "idMap" ALTER COLUMN "id" SET DEFAULT nextval('idmap_id_seq');
ALTER SEQUENCE idmap_id_seq OWNED BY "idMap"."id";

-- AddForeignKey
ALTER TABLE "Manager" ADD CONSTRAINT "Manager_id_fkey" FOREIGN KEY ("id") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HR" ADD CONSTRAINT "HR_id_fkey" FOREIGN KEY ("id") REFERENCES "Employee"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

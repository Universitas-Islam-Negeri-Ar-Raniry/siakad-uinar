import { FieldGroup, FieldSet } from "@/components/ui/field";
import type { DetailProps } from "../../utils";
import { DetailItem, DetailList } from "@/lib/detail";
import { formatTanggalID } from "@/lib/utils";

export default function InformasiUmum({ ...content }: DetailProps) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Jenis Kelamin" value={content?.mahasiswa?.jenis_kelamin === "L" ? "Laki - Laki" : "Perempuan"} />
                  <DetailItem label="Tempat Lahir" value={content?.mahasiswa?.tempat_lahir} />
                  <DetailItem label="Tanggal Lahir" value={formatTanggalID(content?.mahasiswa?.tanggal_lahir)} />
                  <DetailItem label="Agama" value={content?.mahasiswa?.agama?.nama} />
                  <DetailItem label="Suku" value={content?.mahasiswa?.suku?.nama} />
                  <DetailItem label="Berat Badan (Kg)" value={content?.mahasiswa?.berat_badan} />
                  <DetailItem label="Tinggi Badan (cm)" value={content?.mahasiswa?.tinggi_badan} />
                  <DetailItem label="Golongan Darah" value={content?.mahasiswa?.golongan_darah} />
                  <DetailItem label="Transportasi" value={content?.mahasiswa?.alat_transportasi?.nama} />
                  <DetailItem label="No. Telepon" value={content?.mahasiswa?.telepon} />
                  <DetailItem label="No. HP" value={content?.mahasiswa?.handphone} />
                  <DetailItem label="Email Kampus" value={content?.mahasiswa?.email_campus} />
                  <DetailItem label="Email Pribadi" value={content?.mahasiswa?.email} />
                  <DetailItem label="Alamat" value={content?.mahasiswa?.jalan} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Kewarganegaraan" value={content?.mahasiswa?.negara?.nama} />
                  <DetailItem label="NIK / No. KTP" value={content?.mahasiswa?.nik} />
                  <DetailItem label="No. KK" value={content?.mahasiswa?.nomor_kk} />
                  <DetailItem label="NPWP" value={content?.mahasiswa?.npwp} />
                  <DetailItem label="Nomor KPS" value={content?.mahasiswa?.nomor_kps} />
                  <DetailItem label="Ukuran Jas Almamater" value={content?.mahasiswa?.jas_almamater?.nama} />
                  <DetailItem label="RT" value={content?.mahasiswa?.rt} />
                  <DetailItem label="RW" value={content?.mahasiswa?.rw} />
                  <DetailItem label="Dusun" value={content?.mahasiswa?.dusun} />
                  <DetailItem label="Desa / Kelurahan" value={content?.mahasiswa?.kelurahan} />
                  <DetailItem label="Provinsi" value={content?.mahasiswa?.wilayah?.wilayah?.wilayah?.nama} />
                  <DetailItem label="Kota/Kabupaten" value={content?.mahasiswa?.wilayah?.wilayah?.nama} />
                  <DetailItem label="Kecamatan" value={content?.mahasiswa?.wilayah?.nama} />
                  <DetailItem label="Kode Pos" value={content?.mahasiswa?.kode_pos} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}

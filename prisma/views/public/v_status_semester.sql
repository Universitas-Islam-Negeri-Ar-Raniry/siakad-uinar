WITH status_semester AS (
  SELECT
    rp.id_prodi,
    rp.id_periode_masuk,
    ss_1.id_semester,
    count(*) FILTER (
      WHERE
        (ss_1.id IS NULL)
    ) AS belum_status,
    count(*) FILTER (
      WHERE
        ((ss_1.id_status_mahasiswa) :: text = 'A' :: text)
    ) AS aktif,
    count(*) FILTER (
      WHERE
        ((ss_1.id_status_mahasiswa) :: text = 'N' :: text)
    ) AS non_aktif,
    count(*) FILTER (
      WHERE
        ((ss_1.id_status_mahasiswa) :: text = 'C' :: text)
    ) AS cuti,
    count(*) FILTER (
      WHERE
        ((ss_1.id_status_mahasiswa) :: text = 'G' :: text)
    ) AS double_degree,
    count(*) FILTER (
      WHERE
        ((ss_1.id_status_mahasiswa) :: text = 'M' :: text)
    ) AS kampus_merdeka
  FROM
    (
      riwayat_pendidikan rp
      LEFT JOIN public.status_semester ss_1 ON ((ss_1.id_riwayat_pendidikan = rp.id))
    )
  GROUP BY
    rp.id_prodi,
    rp.id_periode_masuk,
    ss_1.id_semester
),
status_krs AS (
  SELECT
    rp.id_prodi,
    rp.id_periode_masuk,
    k.id_periode,
    count(*) FILTER (
      WHERE
        (k.status = 'DRAFT' :: status_krs)
    ) AS belum_diajukan,
    count(*) FILTER (
      WHERE
        (k.status = 'PENGAJUAN' :: status_krs)
    ) AS belum_disetujui,
    0 AS sedang_skripsi
  FROM
    (
      riwayat_pendidikan rp
      LEFT JOIN krs k ON ((k.id_riwayat_pendidikan = rp.id))
    )
  GROUP BY
    rp.id_prodi,
    rp.id_periode_masuk,
    k.id_periode
),
lulus AS (
  SELECT
    rp.id_prodi,
    rp.id_periode_masuk,
    ld.id_periode_keluar,
    count(*) FILTER (
      WHERE
        ((ld.id_jenis_keluar) :: text = '3' :: text)
    ) AS dropout,
    count(*) FILTER (
      WHERE
        (
          (ld.id_jenis_keluar) :: text <> ALL (ARRAY ['1'::text, '3'::text])
        )
    ) AS keluar,
    count(*) FILTER (
      WHERE
        (
          (ld.id_jenis_keluar) :: text = ANY (ARRAY ['1'::text, '0'::text])
        )
    ) AS lulus
  FROM
    (
      riwayat_pendidikan rp
      JOIN lulus_do ld ON ((ld.id_riwayat_pendidikan = rp.id))
    )
  GROUP BY
    rp.id_prodi,
    rp.id_periode_masuk,
    ld.id_periode_keluar
)
SELECT
  ps.id_fakultas,
  ps.id AS id_prodi,
  f.nama AS nama_fakultas,
  ps.nama AS nama_prodi,
  tp.jenjang AS jenjang_prodi,
  ss.id_semester,
  COALESCE(ss.belum_status, (0) :: bigint) AS total_belum_status,
  COALESCE(ss.aktif, (0) :: bigint) AS total_aktif,
  COALESCE(ss.non_aktif, (0) :: bigint) AS total_non_aktif,
  COALESCE(ss.cuti, (0) :: bigint) AS total_cuti,
  COALESCE(ss.double_degree, (0) :: bigint) AS total_double_degree,
  COALESCE(ss.kampus_merdeka, (0) :: bigint) AS total_kampus_merdeka,
  COALESCE(sk.belum_diajukan, (0) :: bigint) AS total_krs_belum_diajukan,
  COALESCE(sk.belum_disetujui, (0) :: bigint) AS total_krs_belum_disetujui,
  COALESCE(sk.sedang_skripsi, 0) AS total_sedang_skripsi,
  COALESCE(l.dropout, (0) :: bigint) AS total_dropout,
  COALESCE(l.keluar, (0) :: bigint) AS total_keluar,
  COALESCE(l.lulus, (0) :: bigint) AS total_lulus,
  ss.id_periode_masuk
FROM
  (
    (
      (
        (
          (
            fakultas f
            JOIN program_studi ps ON ((ps.id_fakultas = f.id))
          )
          JOIN tingkat_pend tp ON ((tp.id = ps.id_jenjang_pend))
        )
        LEFT JOIN status_semester ss ON ((ss.id_prodi = ps.id))
      )
      LEFT JOIN status_krs sk ON (
        (
          (sk.id_prodi = ps.id)
          AND (sk.id_periode_masuk = ss.id_periode_masuk)
          AND (sk.id_periode = ss.id_semester)
        )
      )
    )
    LEFT JOIN lulus l ON (
      (
        (l.id_prodi = ps.id)
        AND (l.id_periode_masuk = ss.id_periode_masuk)
        AND (l.id_periode_keluar = ss.id_semester)
      )
    )
  );
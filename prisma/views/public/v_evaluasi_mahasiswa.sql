WITH lama_studi AS (
  SELECT
    ss.id_riwayat_pendidikan,
    count(*) AS lama_studi
  FROM
    (
      riwayat_pendidikan rp_1
      JOIN status_semester ss ON ((ss.id_riwayat_pendidikan = rp_1.id))
    )
  WHERE
    (
      (rp_1.id_jenis_keluar IS NULL)
      AND ("right"((ss.id_semester) :: text, 1) <> '3' :: text)
    )
  GROUP BY
    ss.id_riwayat_pendidikan
),
semester_terakhir AS (
  SELECT
    DISTINCT ON (ss.id_riwayat_pendidikan) ss.id,
    ss.id_riwayat_pendidikan,
    ss.id_semester,
    ss.semester,
    ss.id_status_mahasiswa,
    ss.ips,
    ss.ipk,
    ss.sks_semester,
    ss.total_sks,
    ss.biaya_kuliah_smt,
    ss.id_pembiayaan,
    ss.create_at,
    ss.update_at,
    ss.user_modified,
    ss.total_sks_lulus,
    ss.ipk_lulus,
    ss.sks_lulus,
    ss.total_sks_pakai
  FROM
    status_semester ss
  WHERE
    ("right"((ss.id_semester) :: text, 1) <> '3' :: text)
  ORDER BY
    ss.id_riwayat_pendidikan,
    ss.id_semester DESC
)
SELECT
  rp.id,
  rp.nim,
  m.nama_mahasiswa,
  rp.id_prodi,
  tp.jenjang AS jenjang_prodi,
  ps.nama AS nama_prodi,
  ps.id_fakultas,
  f.nama AS nama_fakultas,
  rp.id_periode_masuk,
  p.nama AS periode_masuk,
  ls.lama_studi,
  tp.masa_studi,
  tp.max_studi,
  st.semester,
  st.ipk_lulus,
  st.total_sks_lulus
FROM
  (
    (
      (
        (
          (
            (
              (
                riwayat_pendidikan rp
                JOIN mahasiswa m ON ((m.id = rp.id_mahasiswa))
              )
              JOIN program_studi ps ON ((ps.id = rp.id_prodi))
            )
            JOIN fakultas f ON ((f.id = ps.id_fakultas))
          )
          JOIN lama_studi ls ON ((ls.id_riwayat_pendidikan = rp.id))
        )
        JOIN tingkat_pend tp ON ((tp.id = ps.id_jenjang_pend))
      )
      JOIN semester_terakhir st ON ((st.id_riwayat_pendidikan = rp.id))
    )
    JOIN periode p ON ((p.id_periode = rp.id_periode_masuk))
  )
WHERE
  (
    (rp.id_jenis_keluar IS NULL)
    AND ((ls.lama_studi) :: numeric > tp.masa_studi)
  );
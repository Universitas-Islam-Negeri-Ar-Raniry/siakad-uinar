WITH lancar_kuliah AS (
  SELECT
    ss_1.id_riwayat_pendidikan
  FROM
    (
      (
        (
          status_semester ss_1
          JOIN riwayat_pendidikan rp_1 ON ((rp_1.id = ss_1.id_riwayat_pendidikan))
        )
        JOIN program_studi ps_1 ON ((ps_1.id = rp_1.id_prodi))
      )
      JOIN tingkat_pend tp_1 ON ((tp_1.id = ps_1.id_jenjang_pend))
    )
  WHERE
    (
      (
        (ss_1.id_status_mahasiswa) :: text = ANY (
          ARRAY [('A'::character varying)::text, ('G'::character varying)::text, ('M'::character varying)::text, ('U'::character varying)::text]
        )
      )
      AND ((rp_1.id_jenis_keluar) :: text = '1' :: text)
    )
  GROUP BY
    ss_1.id_riwayat_pendidikan,
    tp_1.masa_studi
  HAVING
    ((count(*)) :: numeric <= tp_1.masa_studi)
),
resiko_terlambat_lulus AS (
  SELECT
    rp_1.id AS id_riwayat_pendidikan
  FROM
    (
      (
        (
          riwayat_pendidikan rp_1
          JOIN program_studi ps_1 ON ((ps_1.id = rp_1.id_prodi))
        )
        JOIN tingkat_pend tp_1 ON ((tp_1.id = ps_1.id_jenjang_pend))
      )
      CROSS JOIN (
        SELECT
          p_1.id_periode
        FROM
          periode p_1
        WHERE
          (p_1.status = 'AKTIF' :: "IsAktifStatusEnum")
        LIMIT
          1
      ) p
    )
  WHERE
    (
      (rp_1.id_jenis_keluar IS NULL)
      AND (
        (
          (
            (
              (
                (
                  ("substring"((p.id_periode) :: text, 1, 4)) :: integer * 2
                ) + ("substring"((p.id_periode) :: text, 5, 1)) :: integer
              ) - (
                (
                  ("substring"((rp_1.id_periode_masuk) :: text, 1, 4)) :: integer * 2
                ) + ("substring"((rp_1.id_periode_masuk) :: text, 5, 1)) :: integer
              )
            ) + 1
          )
        ) :: numeric = tp_1.masa_studi
      )
    )
),
ipk_lulus_data AS (
  SELECT
    DISTINCT ON (ss_1.id_riwayat_pendidikan) ss_1.id_riwayat_pendidikan,
    ss_1.ipk_lulus
  FROM
    (
      status_semester ss_1
      JOIN riwayat_pendidikan rp_1 ON ((rp_1.id = ss_1.id_riwayat_pendidikan))
    )
  WHERE
    ((rp_1.id_jenis_keluar) :: text = '1' :: text)
  ORDER BY
    ss_1.id_riwayat_pendidikan,
    ss_1.id_semester DESC
)
SELECT
  rp.angkatan,
  rp.id_prodi,
  ps.id_fakultas,
  count(DISTINCT rp.id) AS total_riwayat_pendidikan,
  count(DISTINCT rp.id) FILTER (
    WHERE
      ((rp.id_jenis_keluar) :: text = '1' :: text)
  ) AS total_lulus,
  count(DISTINCT rp.id) FILTER (
    WHERE
      (
        ((rp.id_jenis_keluar) :: text = '1' :: text)
        AND (
          (
            (
              (
                (
                  (
                    ("substring"((ld.id_periode_keluar) :: text, 1, 4)) :: integer * 2
                  ) + ("substring"((ld.id_periode_keluar) :: text, 5, 1)) :: integer
                ) - (
                  (
                    ("substring"((rp.id_periode_masuk) :: text, 1, 4)) :: integer * 2
                  ) + ("substring"((rp.id_periode_masuk) :: text, 5, 1)) :: integer
                )
              ) + 1
            )
          ) :: numeric <= tp.masa_studi
        )
      )
  ) AS lulus_tepat_waktu,
  count(DISTINCT rp.id) FILTER (
    WHERE
      (
        ((rp.id_jenis_keluar) :: text = '1' :: text)
        AND (
          (
            (
              (
                (
                  (
                    ("substring"((ld.id_periode_keluar) :: text, 1, 4)) :: integer * 2
                  ) + ("substring"((ld.id_periode_keluar) :: text, 5, 1)) :: integer
                ) - (
                  (
                    ("substring"((rp.id_periode_masuk) :: text, 1, 4)) :: integer * 2
                  ) + ("substring"((rp.id_periode_masuk) :: text, 5, 1)) :: integer
                )
              ) + 1
            )
          ) :: numeric > tp.masa_studi
        )
      )
  ) AS lulus_terlambat,
  count(DISTINCT rp.id) FILTER (
    WHERE
      ((ss.id_status_mahasiswa) :: text = 'C' :: text)
  ) AS cuti,
  count(DISTINCT rp.id) FILTER (
    WHERE
      ((ss.id_status_mahasiswa) :: text = 'N' :: text)
  ) AS non_aktif,
  COALESCE(
    round(
      avg(
        (
          (
            (
              (
                ("substring"((ld.id_periode_keluar) :: text, 1, 4)) :: integer * 2
              ) + ("substring"((ld.id_periode_keluar) :: text, 5, 1)) :: integer
            ) - (
              (
                ("substring"((rp.id_periode_masuk) :: text, 1, 4)) :: integer * 2
              ) + ("substring"((rp.id_periode_masuk) :: text, 5, 1)) :: integer
            )
          ) + 1
        )
      ) FILTER (
        WHERE
          ((rp.id_jenis_keluar) :: text = '1' :: text)
      ),
      2
    ),
    (0) :: numeric
  ) AS rata_rata_masa_studi,
  ps.id_jenjang_pend,
  count(DISTINCT lk.id_riwayat_pendidikan) AS lancar_sks,
  count(DISTINCT rtl.id_riwayat_pendidikan) AS resiko_terlambat_lulus,
  count(DISTINCT rp.id) FILTER (
    WHERE
      (rp.id_jenis_keluar IS NULL)
  ) AS total_mahasiswa_aktif,
  COALESCE(
    round(
      avg(ild.ipk_lulus) FILTER (
        WHERE
          (
            ((rp.id_jenis_keluar) :: text = '1' :: text)
            AND (
              (
                (
                  (
                    (
                      (
                        ("substring"((ld.id_periode_keluar) :: text, 1, 4)) :: integer * 2
                      ) + ("substring"((ld.id_periode_keluar) :: text, 5, 1)) :: integer
                    ) - (
                      (
                        ("substring"((rp.id_periode_masuk) :: text, 1, 4)) :: integer * 2
                      ) + ("substring"((rp.id_periode_masuk) :: text, 5, 1)) :: integer
                    )
                  ) + 1
                )
              ) :: numeric <= tp.masa_studi
            )
          )
      ),
      2
    ),
    (0) :: numeric
  ) AS rata_rata_ipk_lulus_tepat_waktu,
  COALESCE(
    round(
      avg(ild.ipk_lulus) FILTER (
        WHERE
          (
            ((rp.id_jenis_keluar) :: text = '1' :: text)
            AND (
              (
                (
                  (
                    (
                      (
                        ("substring"((ld.id_periode_keluar) :: text, 1, 4)) :: integer * 2
                      ) + ("substring"((ld.id_periode_keluar) :: text, 5, 1)) :: integer
                    ) - (
                      (
                        ("substring"((rp.id_periode_masuk) :: text, 1, 4)) :: integer * 2
                      ) + ("substring"((rp.id_periode_masuk) :: text, 5, 1)) :: integer
                    )
                  ) + 1
                )
              ) :: numeric > tp.masa_studi
            )
          )
      ),
      2
    ),
    (0) :: numeric
  ) AS rata_rata_ipk_lulus_terlambat
FROM
  (
    (
      (
        (
          (
            (
              (
                riwayat_pendidikan rp
                JOIN program_studi ps ON ((ps.id = rp.id_prodi))
              )
              JOIN tingkat_pend tp ON ((tp.id = ps.id_jenjang_pend))
            )
            LEFT JOIN lulus_do ld ON ((ld.id_riwayat_pendidikan = rp.id))
          )
          LEFT JOIN status_semester ss ON (
            (
              (ss.id_riwayat_pendidikan = rp.id)
              AND (
                ss.id_semester = (
                  SELECT
                    p.id_periode
                  FROM
                    periode p
                  WHERE
                    (p.status = 'AKTIF' :: "IsAktifStatusEnum")
                )
              )
            )
          )
        )
        LEFT JOIN lancar_kuliah lk ON ((lk.id_riwayat_pendidikan = rp.id))
      )
      LEFT JOIN resiko_terlambat_lulus rtl ON ((rtl.id_riwayat_pendidikan = rp.id))
    )
    LEFT JOIN ipk_lulus_data ild ON ((ild.id_riwayat_pendidikan = rp.id))
  )
GROUP BY
  rp.angkatan,
  rp.id_prodi,
  ps.id_fakultas,
  ps.id_jenjang_pend
ORDER BY
  rp.angkatan;
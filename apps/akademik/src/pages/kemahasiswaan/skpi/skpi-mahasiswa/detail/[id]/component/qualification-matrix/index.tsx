import type { CSSProperties } from "react";
import { kkniMatrixConfig, type MatrixCell, type QualificationMatrixConfig, type SideLabel } from "./config";

function SideInfo({ side, color, className = "" }: { side: SideLabel; color: string; className?: string }) {
   return (
      <div className={`flex flex-col items-center justify-center text-center ${className}`}>
         <div className="text-sm font-bold uppercase" style={{ color }}>
            {side.title}
         </div>
         <div className="mt-1 max-w-28 text-[10px] font-bold uppercase leading-tight text-black">{side.subtitle}</div>
      </div>
   );
}

export default function QualificationMatrix({ config = kkniMatrixConfig }: { config?: QualificationMatrixConfig }) {
   const { colors, columns, rowLabels, cells, footerGroups, sides, cellSize } = config;

   // kolom: label kiri + kolom jenjang + kolom pendukung kanan
   const gridStyle: CSSProperties = {
      display: "grid",
      gridTemplateColumns: `repeat(${columns.length + 2}, ${cellSize}px)`,
      gridAutoRows: `${cellSize}px`,
      gap: 1,
      backgroundColor: colors.border,
      border: `1px solid ${colors.border}`,
   };

   const cellStyle = (cell: MatrixCell): CSSProperties => ({
      backgroundColor: cell.color ?? colors[cell.type],
      color: cell.textColor ?? (cell.type === "level" ? "#FFFFFF" : "#000000"),
   });

   const baseCell = "flex items-center justify-center text-[8px] leading-none";
   const support = { backgroundColor: colors.pendukung };

   return (
      <div className="overflow-x-auto">
         <div
            className="mx-auto grid w-fit grid-cols-[auto_auto_auto] items-center gap-x-4 gap-y-2 px-6 py-3 font-sans"
            style={{ backgroundColor: colors.background }}
         >
            <SideInfo side={sides.top} color={colors.title} className="col-start-2" />

            <SideInfo side={sides.left} color={colors.title} className="col-start-1 row-start-2" />

            <div className="col-start-2 row-start-2" style={gridStyle}>
               {/* header kolom */}
               <div style={support} />
               {columns.map((col) => (
                  <div key={col} className={baseCell} style={support}>
                     {col}
                  </div>
               ))}
               <div style={support} />

               {/* isi matriks */}
               {cells.map((row, rowIndex) => {
                  const rowLabel = rowLabels[rowIndex];
                  return [
                     <div
                        key={`label-${rowIndex}`}
                        className={baseCell}
                        style={rowLabel ? { backgroundColor: colors.label } : support}
                     >
                        {rowLabel}
                     </div>,
                     ...row.map((cell, colIndex) => (
                        <div key={`${rowIndex}-${colIndex}`} className={baseCell} style={cellStyle(cell)}>
                           {cell.text}
                        </div>
                     )),
                     <div key={`right-${rowIndex}`} style={support} />,
                  ];
               })}

               {/* footer kategori jabatan */}
               <div style={support} />
               {footerGroups.map((group) => (
                  <div key={group.label} className={baseCell} style={{ ...support, gridColumn: `span ${group.span}` }}>
                     {group.label}
                  </div>
               ))}
               <div style={support} />
            </div>

            <SideInfo side={sides.right} color={colors.title} className="col-start-3 row-start-2" />

            <SideInfo side={sides.bottom} color={colors.title} className="col-start-2 row-start-3" />
         </div>
      </div>
   );
}

export interface Hari {
   id: number;
   nama?: string;
}

export type HariPayload = Omit<Hari, "id">;

export interface HariFormValues {
   nama: string;
}

export const hariFormDefaults: HariFormValues = {
   nama: "",
};

export const mapHariToFormValues = (
   value: Partial<HariPayload> | null | undefined,
): HariFormValues => ({
   nama: String(value?.nama ?? ""),
});

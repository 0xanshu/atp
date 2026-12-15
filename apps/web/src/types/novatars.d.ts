declare module "novatars" {
  export type AvatarLayer =
    | "outfit"
    | "face"
    | "eyes"
    | "mouth"
    | "hair"
    | "beard"
    | "glasses"
    | "accessories";

  export type AvatarGenome = {
    seed: string;
    facing: "left" | "right";
    background: string | null;
    shape: "circle" | "square" | "none";
  } & Record<AvatarLayer, number>;

  export type AvatarOptions = {
    seed?: string | number;
    parts?: Partial<Record<AvatarLayer, number>>;
    weights?: Partial<
      Record<"hair" | "beard" | "glasses" | "accessories", number>
    >;
    facing?: "left" | "right" | "random";
    background?: string | null;
    shape?: "circle" | "square" | "none";
  };

  export type RenderOptions = {
    fit?: "contain" | "tight";
    outline?: boolean;
    clip?: boolean;
  };

  export function genome(options?: AvatarOptions): AvatarGenome;
  export function render(genome: AvatarGenome, options?: RenderOptions): string;
  export function encode(genome: AvatarGenome): string;
  export function decode(
    code: string,
    extra?: Partial<AvatarGenome>,
  ): AvatarGenome;
  export function createAvatar(options?: AvatarOptions): string;
}

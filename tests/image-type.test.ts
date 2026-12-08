import { expect, it } from "vitest";
import { detectImageType } from "@/modules/uploads/image-type";

it.each([
  ["jpg", Buffer.from([0xff, 0xd8, 0xff, 0xe0])],
  ["png", Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
  ["webp", Buffer.from("RIFF0000WEBPVP8 ", "latin1")],
])("reconoce %s por su contenido", (type, bytes) => {
  expect(detectImageType(bytes)).toBe(type);
});

it.each(["<svg xmlns='http://www.w3.org/2000/svg'/>", "<script>alert(1)</script>", ""])("rechaza %j", (content) => {
  expect(detectImageType(Buffer.from(content))).toBeNull();
});

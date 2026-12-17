import { describe, expect, it } from "vitest";
import { validEmail, submissionSucceeded } from "../clyro/contact";
describe("Contato Clyro", () => {
  it("só aceita e-mail válido", () => {
    expect(validEmail("cliente@example.com")).toBe(true);
    expect(validEmail("cliente")).toBe(false);
    expect(validEmail("cliente@ ")).toBe(false);
  });
  it("só mostra sucesso quando o serviço confirma", () => {
    expect(submissionSucceeded(true, {success: "true"})).toBe(true);
    expect(submissionSucceeded(true, {success: true})).toBe(true);
    expect(submissionSucceeded(true, {success: "false"})).toBe(false);
    expect(submissionSucceeded(false, {success: true})).toBe(false);
    expect(submissionSucceeded(true, {})).toBe(false);
  });
});

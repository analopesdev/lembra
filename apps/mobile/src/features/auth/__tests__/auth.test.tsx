import { act, fireEvent, render, screen } from "@testing-library/react-native";

import { AuthFailure, session } from "@/data/auth";
import "@/shared/i18n";

import { CodeScreen } from "../CodeScreen";
import { EmailScreen } from "../EmailScreen";

jest.mock("@/data/auth", () => {
  const actual = jest.requireActual("@/data/auth/api");
  return {
    AuthFailure: actual.AuthFailure,
    session: { requestCode: jest.fn(), verify: jest.fn() },
  };
});

const requestCode = session.requestCode as jest.Mock;
const verify = session.verify as jest.Mock;
const noop = () => undefined;
const press = (name: string) => act(async () => fireEvent.press(screen.getByRole("button", { name })));

beforeEach(() => {
  requestCode.mockReset().mockResolvedValue(undefined);
  verify.mockReset().mockResolvedValue(undefined);
});

describe("Entrar com e-mail", () => {
  it("valida o e-mail antes de chamar o servidor e envia em minúsculas", async () => {
    const onSent = jest.fn();
    await render(<EmailScreen mode="signin" onSent={onSent} onSwitch={noop} onBack={noop} />);
    await fireEvent.changeText(screen.getByLabelText("E-mail"), "sem-arroba");
    await press("Enviar código");
    expect(screen.getByText("Digite um e-mail válido.")).toBeTruthy();
    expect(requestCode).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByLabelText("E-mail"), " Ana@Email.com ");
    await press("Enviar código");
    expect(requestCode).toHaveBeenCalledWith("ana@email.com");
    expect(onSent).toHaveBeenCalledWith("ana@email.com", "");
  });

  it("criar conta exige aceitar os termos e leva o nome", async () => {
    const onSent = jest.fn();
    await render(<EmailScreen mode="signup" onSent={onSent} onSwitch={noop} onBack={noop} />);
    await fireEvent.changeText(screen.getByLabelText("Como quer ser chamada?"), "Ana");
    await fireEvent.changeText(screen.getByLabelText("E-mail"), "a@b.com");
    await press("Criar conta");
    expect(requestCode).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByRole("checkbox"));
    await press("Criar conta");
    expect(onSent).toHaveBeenCalledWith("a@b.com", "Ana");
  });

  it("sem servidor mostra mensagem clara", async () => {
    requestCode.mockRejectedValue(new AuthFailure("unavailable"));
    await render(<EmailScreen mode="signin" onSent={noop} onSwitch={noop} onBack={noop} />);
    await fireEvent.changeText(screen.getByLabelText("E-mail"), "a@b.com");
    await press("Enviar código");
    expect(screen.getByText("Não foi possível falar com o servidor. Tente de novo.")).toBeTruthy();
  });
});

describe("Código", () => {
  it("código errado avisa; código certo conclui", async () => {
    verify.mockRejectedValueOnce(new AuthFailure("wrong_code"));
    const onDone = jest.fn();
    await render(<CodeScreen email="a@b.com" name="Ana" onDone={onDone} onBack={noop} />);
    await fireEvent.changeText(screen.getByLabelText("Código de 6 dígitos"), "12 34-56");
    await press("Confirmar");
    expect(screen.getByText("Código errado ou expirado.")).toBeTruthy();
    await press("Confirmar");
    expect(verify).toHaveBeenLastCalledWith(
      expect.objectContaining({ email: "a@b.com", code: "123456", name: "Ana" }),
    );
    expect(onDone).toHaveBeenCalled();
  });
});

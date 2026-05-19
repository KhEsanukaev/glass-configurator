import Calculator from "../components/Calculator";

export default function Home() {
  return (
    <main className={"page-home"}>
      <header className={"page-header"}>
        <h1>Калькулятор стекла</h1>
        <p>
          Введите размеры, выберите стекло и фурнитуру для быстрого расчёта.
        </p>
      </header>

      <Calculator />
    </main>
  );
}

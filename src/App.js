//https://api.frankfurter.app/latest?amount=100&from=EUR&to=USD

import { useEffect, useState } from "react";

function App() {
  const [currency, setCurrency] = useState([]);
  const [amount, setAmount] = useState();
  const [base, setBase] = useState();
  const [target, setTarget] = useState();
  function handleBase(value) {
    setBase(value);
  }
  function handleTarget(value) {
    setTarget(value);
  }
  useEffect(function () {
    async function currnecyAvailable() {
      const res = await fetch("https://api.frankfurter.dev/v1/currencies");
      const data = await res.json();
      setCurrency(Object.keys(data));
    }
    currnecyAvailable();
  }, []);
  return (
    <div className="App">
      <Input amount={amount} setAmount={setAmount} />
      <SelectCurrency currency={currency} onControl={handleBase} />
      <SelectCurrency currency={currency} onControl={handleTarget} />
      <Result amount={amount} base={base} target={target} />
    </div>
  );
}

function Input({ amount, setAmount }) {
  return (
    <input
      placeholder="Put The Amount"
      type="number"
      value={amount}
      min="0"
      onChange={(e) => setAmount(Number(e.target.value))}
    />
  );
}

function SelectCurrency({ currency, onControl }) {
  return (
    <select onChange={(e) => onControl(e.target.value)}>
      {currency.map((el) => (
        <option type="number" key={el}>
          {el}
        </option>
      ))}
    </select>
  );
}

function Result({ amount, base, target }) {
  const [result, setResult] = useState();
  useEffect(() => {
    const controller = new AbortController();

    async function convert() {
      if (!base || !target || !amount) return;

      try {
        const res = await fetch(
          `https://api.frankfurter.dev/v1/latest?base=${base}&symbols=${target}`,
          { signal: controller.signal }
        );
        const data = await res.json();
        console.log(data);
        if (base === target) {
          setResult(1);
          return;
        }
        setResult(data.rates[target]);
      } catch (err) {
        if (err.name === "AbortError") return; // ignore aborts
        throw err;
      }
    }
    convert();
    return () => controller.abort();
  }, [base, target, amount]);

  const convertedCurrency = (amount * result).toFixed(2);

  return (
    <div>
      {!result || !amount ? <div>---</div> : convertedCurrency} {target}
    </div>
  );
}

export default App;

export default function GlassSelector({ options, value, onChange }) {
  return (
    <div className={"form-group"}>
      <label htmlFor={"glass-select"}>Тип стекла</label>
      <select
        id={"glass-select"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name} — {item.pricePerM2} ₽/m2
          </option>
        ))}
      </select>
    </div>
  );
}

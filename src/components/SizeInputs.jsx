export default function SizeInputs({
  width,
  height,
  depth,
  thickness,
  onWidthChange,
  onHeightChange,
  onDepthChange,
  onThicknessChange,
  showDepth,
}) {
  return (
    <div className={"form-group"}>
      <label>Размеры, мм</label>
      <div className={"size-inputs"}>
        <div className={"input-container"}>
          <input
            type={"number"}
            value={width}
            min={"0"}
            placeholder={"Ширина"}
            title={"Ширина изделия в миллиметрах"}
            onChange={(event) => onWidthChange(Number(event.target.value))}
          />
          <p className={"input-description"}>Ширина изделия в миллиметрах</p>
        </div>
        <div className={"input-container"}>
          <input
            type={"number"}
            value={height}
            min={"0"}
            placeholder={"Высота"}
            title={"Высота изделия в миллиметрах"}
            onChange={(event) => onHeightChange(Number(event.target.value))}
          />
          <p className={"input-description"}>Высота изделия в миллиметрах</p>
        </div>
        {showDepth && (
          <div className={"input-container"}>
            <input
              type={"number"}
              value={depth}
              min={"0"}
              placeholder={"Глубина"}
              title={"Глубина изделия в миллиметрах (для угловых кабин)"}
              onChange={(event) => onDepthChange(Number(event.target.value))}
            />
            <p className={"input-description"}>
              Глубина изделия в миллиметрах (для угловых кабин)
            </p>
          </div>
        )}
        <div className={"input-container"}>
          <input
            type={"number"}
            value={thickness}
            min={"0"}
            placeholder={"Толщина"}
            title={"Толщина стекла в миллиметрах"}
            onChange={(event) => onThicknessChange(Number(event.target.value))}
          />
          <p className={"input-description"}>Толщина стекла в миллиметрах</p>
        </div>
      </div>
    </div>
  );
}

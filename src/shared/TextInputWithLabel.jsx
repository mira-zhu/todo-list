function TextInputWithLabel ({
  elementId,
  labelText,
  onChange,
  ref,
  value,
  isRequired=false,
}) {
  return (
    <>
      <label
        htmlFor={elementId}
        className="mr-2"
      >
        {labelText}
      </label>
      <input
          type="text"
          id={elementId}
          ref={ref}
          value={value}
          onChange={onChange}
          required={isRequired}
          className="input w-60"
          maxLength={1000}
      >
      </input>
    </>
  )
}

export default TextInputWithLabel;
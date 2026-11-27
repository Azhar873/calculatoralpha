import { useContext } from "react";
import CalculatorHeadingContext from "../context/CalculatorHeadingContext";

function CalculatorPageHeading({ children }) {
  const heading = useContext(CalculatorHeadingContext);
  return <h1>{heading || children}</h1>;
}

export default CalculatorPageHeading;

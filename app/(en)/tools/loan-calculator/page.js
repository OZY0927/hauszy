import LoanCalculatorPage,{loanCalculatorMetadata} from '../../../../components/pages/LoanCalculatorPage';

export const metadata=loanCalculatorMetadata('en');

export default function CalculatorPage(props){return <LoanCalculatorPage {...props} locale="en"/>}

import LoanCalculatorPage,{loanCalculatorMetadata} from '../../../../../components/pages/LoanCalculatorPage';

export const metadata=loanCalculatorMetadata('ja');

export default function JaCalculatorPage(props){return <LoanCalculatorPage {...props} locale="ja"/>}

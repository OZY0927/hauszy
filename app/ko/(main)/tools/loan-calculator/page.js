import LoanCalculatorPage,{loanCalculatorMetadata} from '../../../../../components/pages/LoanCalculatorPage';

export const metadata=loanCalculatorMetadata('ko');

export default function KoCalculatorPage(props){return <LoanCalculatorPage {...props} locale="ko"/>}

import LoanCalculatorPage,{loanCalculatorMetadata} from '../../../../../components/pages/LoanCalculatorPage';

export const metadata=loanCalculatorMetadata('zh');

export default function ZhCalculatorPage(props){return <LoanCalculatorPage {...props} locale="zh"/>}

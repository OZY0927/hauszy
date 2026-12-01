import LoanCalculatorPage,{loanCalculatorMetadata} from '../../../../../components/pages/LoanCalculatorPage';

export const metadata=loanCalculatorMetadata('zh-hant');

export default function ZhHantCalculatorPage(props){return <LoanCalculatorPage {...props} locale="zh-hant"/>}

import LoanEligibilityPage,{loanEligibilityMetadata} from '../../../../../components/pages/LoanEligibilityPage';

export const metadata=loanEligibilityMetadata('zh');

export default function ZhPage(props){return <LoanEligibilityPage {...props} locale="zh"/>}

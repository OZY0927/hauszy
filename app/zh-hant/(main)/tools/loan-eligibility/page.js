import LoanEligibilityPage,{loanEligibilityMetadata} from '../../../../../components/pages/LoanEligibilityPage';

export const metadata=loanEligibilityMetadata('zh-hant');

export default function ZhHantPage(props){return <LoanEligibilityPage {...props} locale="zh-hant"/>}

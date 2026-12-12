import MyTeamAccordion from "./MyTeamAccordion";

const MyTeamList = ({ rows = [] }) => {
    return (
        <div className="w-full h-full overflow-hidden rounded-sm mb-2 border border-[#E5E7EB] bg-white">
            <div className="grid grid-cols-[2.2fr_1fr_1fr] items-center border-t border-[#E5E7EB] bg-[#F8FAFC] px-4 py-2">
                <div className="text-[10px] font-semibold uppercase text-[#7E8391]">Member</div>
                <div className="text-left text-[10px] font-semibold uppercase text-[#7E8391]">Email</div>
                <div className="text-center text-[10px] font-semibold uppercase text-[#7E8391]">Status</div>
            </div>
            {/* ROOT MEMBERS */}
            {rows.map((row) => {
                return (
                    <MyTeamAccordion
                        key={row.user_id}
                        row={row}
                    />
                );
            })}
        </div>
    );
};
export default MyTeamList;
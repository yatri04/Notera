package app.notera;

import java.util.*;
import java.util.regex.Pattern;

record Progress(List<String> saved, List<String> done, List<String> plan,
                Map<String,Long> reviews, Map<String,String> finishes,
                int minutes, Focus focus, String last, String lang, boolean dark) {
    private static final Pattern TOPIC = Pattern.compile("[0-9]{1,3}-[0-9]{1,3}-[0-9]{1,3}");
    private static final Set<Integer> TIMES = Set.of(5,15,25);
    private static final long MAX_TIME = 8640000000000000L;

    record Focus(String id, int total, long until, int left) {
        boolean valid() {
            return topic(id) && TIMES.contains(total/60) && total%60==0 &&
                   until>=0 && until<MAX_TIME && left>=0 && left<=total;
        }
    }

    private static boolean topic(String id) {
        return id!=null && TOPIC.matcher(id).matches();
    }

    private static boolean list(List<String> ids, boolean subjects) {
        return ids!=null && ids.size()<=1000 && new HashSet<>(ids).size()==ids.size()
               && ids.stream().allMatch(id -> topic(id) || (subjects && id!=null && id.matches("[0-9]{1,3}")));
    }

    boolean valid() {
        return list(saved,true) && list(done,false) && list(plan,false)
            && lang!=null && Set.of("Java","C++","Python").contains(lang)
            && TIMES.contains(minutes) && (last==null || topic(last)) && (focus==null || focus.valid())
            && reviews!=null && reviews.size()<=1000 && reviews.entrySet().stream().allMatch(e ->
                topic(e.getKey()) && e.getValue()!=null && e.getValue()>0 && e.getValue()<MAX_TIME)
            && finishes!=null && finishes.size()<=1000 && finishes.entrySet().stream().allMatch(e ->
                topic(e.getKey()) && e.getValue()!=null && e.getValue().matches("[0-9]{4}-[0-9]{1,2}-[0-9]{1,2}"));
    }
}

namespace LearnHub.Repositories.UnitOfWorkRepo;

public interface IUnitOfWork
{
    Task<T> ExecuteInTransactionAsync<T>(Func<Task<T>> operation);
}
